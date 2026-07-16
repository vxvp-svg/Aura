from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import ChatSession, ChatMessage
from .serializers import ChatSessionSerializer, ChatMessageSerializer
from products.models import Product
from orders.models import Order
from recommendation.recommendation_ai import get_personalized_recommendations, semantic_product_search
import re


class ChatSessionViewSet(viewsets.ModelViewSet):
    serializer_class = ChatSessionSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        if self.request.user.is_authenticated:
            return ChatSession.objects.filter(user=self.request.user)
        return ChatSession.objects.none()

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)

    @action(detail=True, methods=['post'], url_path='message')
    def send_message(self, request, pk=None):
        session = self.get_object()
        user_message = request.data.get('message', '').strip()

        if not user_message:
            return Response({'error': 'Message text is empty'}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Log the user's message
        ChatMessage.objects.create(session=session, sender='USER', message=user_message)

        # 2. Generate AI Response
        bot_response = self.generate_ai_response(user_message, request.user)

        # 3. Log the bot's response
        bot_message_obj = ChatMessage.objects.create(session=session, sender='BOT', message=bot_response)

        return Response(ChatMessageSerializer(bot_message_obj).data, status=status.HTTP_201_CREATED)

    def generate_ai_response(self, text, user):
        """
        Rule-based AI engine using keyword/pattern matching, TF-IDF semantic search,
        and live Django ORM queries for order tracking.
        No external API is required — all logic is self-contained.
        """
        text_lower = text.lower()
        is_auth = hasattr(user, 'is_authenticated') and user.is_authenticated

        # ── Pattern 1: Greeting ───────────────────────────────────
        if any(g in text_lower for g in ['hello', 'hi', 'hey', 'sup', 'greetings', 'good morning', 'good evening']):
            name = f" {user.username}" if is_auth else ""
            return (
                f"Hello{name}! 👋 I'm your **AuraMart AI Stylist**.\n\n"
                "I can help you:\n"
                "- **Search products** — just describe what you want\n"
                "- **Track your order** — share your order number\n"
                "- **Get recommendations** — personalised picks just for you\n"
                "- **Size & fabric guidance** — for the perfect fit\n\n"
                "What can I do for you today?"
            )

        # ── Pattern 2: Order Tracking ─────────────────────────────
        order_match = re.search(r'ord-[a-f0-9]{10}', text_lower)
        if 'track' in text_lower or 'where is my order' in text_lower or 'order status' in text_lower or order_match:
            if order_match:
                order_num = order_match.group(0).upper()
                try:
                    order = Order.objects.get(order_number=order_num)
                    if is_auth and (order.user == user or user.is_staff):
                        city = order.shipping_address.city if hasattr(order, 'shipping_address') and order.shipping_address else 'your address'
                        return (
                            f"📦 **Order {order.order_number}**\n"
                            f"- Placed: {order.created_at.strftime('%d %b %Y')}\n"
                            f"- Status: **{order.status}**\n"
                            f"- Shipping to: {city}\n\n"
                            "Need anything else?"
                        )
                    else:
                        return "I found that order, but please **log in** as the owner to view it for security."
                except Order.DoesNotExist:
                    return f"I couldn't find order **{order_num}**. Please double-check the number (format: ORD-XXXXXXXXXX)."
            elif is_auth:
                last_order = Order.objects.filter(user=user).order_by('-created_at').first()
                if last_order:
                    return (
                        f"📦 Your most recent order is **{last_order.order_number}**\n"
                        f"- Status: **{last_order.status}**\n"
                        f"- Total: **${last_order.total}**\n\n"
                        "Share the order number for full tracking details."
                    )
                else:
                    return "You haven't placed any orders yet. Once you do, I can track them here! 🛍️"
            else:
                return "Please **log in** to track your orders, or share a specific order number (e.g. *ORD-A1B2C3D4E5*)."

        # ── Pattern 3: Size Guide ─────────────────────────────────
        if any(w in text_lower for w in ['size guide', 'size chart', 'what size', 'sizing', 'which size', 'size help']):
            return (
                "📐 **AuraMart Size Guide**\n\n"
                "**Tops & T-Shirts**\n"
                "- XS → Chest 32–34 in\n"
                "- S  → Chest 35–37 in\n"
                "- M  → Chest 38–40 in\n"
                "- L  → Chest 41–43 in\n"
                "- XL → Chest 44–46 in\n"
                "- XXL → Chest 47–49 in\n\n"
                "**Bottoms / Pants**\n"
                "- 28 → Waist 28 in\n"
                "- 30 → Waist 30 in\n"
                "- 32 → Waist 32 in\n"
                "- 34 → Waist 34 in\n\n"
                "**Footwear**: Order your true size — our shoes run true to size.\n\n"
                "Still unsure? Tell me the garment name and I'll give specific advice! 👟"
            )

        # ── Pattern 4: Fabric & Material Quality ──────────────────
        if any(w in text_lower for w in ['fabric', 'material', 'quality', 'cotton', 'polyester', 'linen', 'wool']):
            return (
                "🧵 **AuraMart Fabric Standards**\n\n"
                "We source fabrics ethically with strict quality standards:\n\n"
                "- **Cotton** — 180–220 GSM ring-spun, pre-shrunk, GOTS certified\n"
                "- **Polyester** — recycled-blend, moisture-wicking, 4-way stretch\n"
                "- **Linen** — 100% European linen, breathable & lightweight\n"
                "- **Wool** — Merino 17.5 micron, ultra-soft, odour-resistant\n"
                "- **Denim** — Selvedge & Slub weave, 10–14 oz weight options\n\n"
                "All products carry a **60-day quality guarantee** — no questions asked. 🌿\n\n"
                "Want me to find a specific fabric type in our catalogue?"
            )

        # ── Pattern 5: Recommendations ────────────────────────────
        if any(w in text_lower for w in ['recommend', 'suggest', 'should i buy', 'what should i get', 'best products', 'top picks']):
            recs = get_personalized_recommendations(user if is_auth else None, limit=4)
            if recs:
                lines = "\n".join([f"- **{p.title}** — *${p.current_price}* ({p.category.name})" for p in recs])
                return (
                    f"✨ **Personalised picks for you:**\n\n"
                    f"{lines}\n\n"
                    "Would you like details or to add any to your cart?"
                )
            return "Browse our **Shop** for the latest arrivals — we update stock daily! 🛒"

        # ── Pattern 6: Return / Refund Policy ────────────────────
        if any(w in text_lower for w in ['return', 'refund', 'exchange', 'money back', 'policy']):
            return (
                "↩️ **AuraMart Returns & Refunds**\n\n"
                "- **Free returns** within **30 days** of delivery\n"
                "- Refunds processed within **5–7 business days** to original payment\n"
                "- Items must be unworn, tags attached, and in original packaging\n"
                "- **Exchange**: Available for size/colour changes within 30 days\n\n"
                "To initiate a return, go to **My Orders → Return Item**.\n"
                "Need help starting a return? I can guide you step by step! 📦"
            )

        # ── Pattern 7: Shipping & Delivery ───────────────────────
        if any(w in text_lower for w in ['shipping', 'delivery', 'when will', 'arrive', 'dispatch']):
            return (
                "🚚 **AuraMart Shipping Info**\n\n"
                "- **Standard Delivery** — 3–5 business days (Free over ₹999)\n"
                "- **Express Delivery** — 1–2 business days (₹199)\n"
                "- **Same-Day Delivery** — Select cities, order before 12 PM (₹299)\n\n"
                "You'll receive a tracking email once your order ships.\n\n"
                "Free shipping on all orders above **₹999**! 🎉"
            )

        # ── Pattern 8: Payment Methods ───────────────────────────
        if any(w in text_lower for w in ['payment', 'pay', 'credit card', 'debit', 'upi', 'emi', 'cash on delivery', 'cod']):
            return (
                "💳 **Payment Options at AuraMart**\n\n"
                "- Credit & Debit Cards (Visa, Mastercard, Amex, RuPay)\n"
                "- UPI (PhonePe, GPay, Paytm, BHIM)\n"
                "- Net Banking (All major banks)\n"
                "- EMI — No-cost EMI on orders above ₹3,000\n"
                "- Cash on Delivery — Available for orders up to ₹5,000\n"
                "- AuraMart Wallet — Instant checkout\n\n"
                "All transactions are **SSL encrypted** for your security. 🔒"
            )

        # ── Pattern 9: Cart / Checkout Help ──────────────────────
        if any(w in text_lower for w in ['checkout', 'cart', 'how to buy', 'how to order', 'place order']):
            return (
                "🛒 **How to Place an Order**\n\n"
                "1. Browse the **Shop** and add items to your cart\n"
                "2. Click the **Cart icon** (top-right) to review your items\n"
                "3. Click **Checkout** and enter your shipping address\n"
                "4. Choose your payment method and confirm\n"
                "5. You'll receive an order confirmation email instantly!\n\n"
                "Running into any issues? I'm here to help! 😊"
            )

        # ── Pattern 10: Product Search ────────────────────────────
        search_triggers = [
            'do you have', 'search for', 'find', 'show me', 'looking for',
            'price of', 'buy', 'shop for', 'shoe', 'shirt', 'jacket',
            'phone', 'laptop', 'dress', 'sneaker', 'book', 'headphone'
        ]
        if any(kw in text_lower for kw in search_triggers):
            query_entity = text
            for kw in ['do you have', 'search for', 'find', 'show me', 'looking for', 'price of', 'please', 'any', 'some']:
                query_entity = re.sub(kw, '', query_entity, flags=re.IGNORECASE)
            query_entity = query_entity.strip('? .!').strip()

            if len(query_entity) > 2:
                results = semantic_product_search(query_entity)[:3]
                if results:
                    lines = ""
                    for p in results:
                        stock_label = "✅ In Stock" if p.stock > 0 else "❌ Out of Stock"
                        lines += f"- **{p.title}** | ₹{p.current_price} | {stock_label}\n"
                        lines += f"  _{p.description[:80]}..._\n"
                    return f"🔍 **Products matching your search:**\n\n{lines}\nWould you like more details on any of these?"

        # ── Pattern 11: Discount / Coupon ─────────────────────────
        if any(w in text_lower for w in ['coupon', 'discount', 'promo', 'offer', 'deal', 'sale']):
            return (
                "🏷️ **Current Offers at AuraMart**\n\n"
                "- **AURA10** — 10% off on first order\n"
                "- **SAVE20** — ₹200 off on orders above ₹1,500\n"
                "- **FESTIVE30** — 30% off selected items during festive sales\n\n"
                "Enter the coupon code at checkout. Some exclusions may apply.\n\n"
                "Members get **early access** to all sales! Join AuraMart Premium 🌟"
            )

        # ── Fallback ──────────────────────────────────────────────
        return (
            "I'm not sure I fully understand your query. Here's what I can help with:\n\n"
            "- 🔍 **Search products** — e.g. *'show me running shoes'*\n"
            "- 📦 **Track orders** — e.g. *'track ORD-A1B2C3D4E5'*\n"
            "- ✨ **Recommendations** — e.g. *'recommend products for me'*\n"
            "- 📐 **Size guide** — e.g. *'help with size guide'*\n"
            "- ↩️ **Returns policy** — e.g. *'how do I return an item?'*\n\n"
            "Could you rephrase your question? I'm happy to help! 😊"
        )
