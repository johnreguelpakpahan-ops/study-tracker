from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models

class Course(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)

class Topic(models.Model):
    STATUS = [("todo", "Todo"), ("in_progress", "In progress"), ("done", "Done")]
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="topics")
    title = models.CharField(max_length=150)
    target_hours = models.DecimalField(max_digits=5, decimal_places=1, default=1, validators=[MinValueValidator(0)])
    done_hours = models.DecimalField(max_digits=5, decimal_places=1, default=0, validators=[MinValueValidator(0)])
    status = models.CharField(max_length=20, choices=STATUS, default="todo")
    note = models.TextField(blank=True)
