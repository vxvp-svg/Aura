from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, Profile, Address

class CustomUserAdmin(UserAdmin):
    model = CustomUser
    list_display = ['email', 'username', 'user_type', 'email_verified', 'is_staff']
    fieldsets = UserAdmin.fieldsets + (
        ('E-Commerce Metadata', {'fields': ('user_type', 'email_verified', 'otp_code', 'otp_expiry')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('E-Commerce Metadata', {
            'classes': ('wide',),
            'fields': ('email', 'user_type', 'email_verified'),
        }),
    )

admin.site.register(CustomUser, CustomUserAdmin)
admin.site.register(Profile)
admin.site.register(Address)
