from django.contrib import admin
from .models import ChatSession, ChatMessage

class ChatMessageInline(admin.TabularInline):
    model = ChatMessage
    extra = 0

class ChatSessionAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'created_at']
    inlines = [ChatMessageInline]

admin.site.register(ChatSession, ChatSessionAdmin)
admin.site.register(ChatMessage)
