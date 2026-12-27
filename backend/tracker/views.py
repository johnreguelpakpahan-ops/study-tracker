from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.db.models import Sum
from rest_framework import serializers, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import Course, Topic

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["username", "password"]

    def create(self, data):
        return User.objects.create_user(**data)

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ["id", "name"]

class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topic
        fields = "__all__"

    def validate_course(self, course):
        if course.user != self.context["request"].user:
            raise serializers.ValidationError("Mata kuliah tidak ditemukan.")
        return course

@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    s = RegisterSerializer(data=request.data)
    s.is_valid(raise_exception=True)
    s.save()
    return Response(s.data, status=201)

class CourseViewSet(viewsets.ModelViewSet):
    serializer_class = CourseSerializer

    def get_queryset(self):
        return Course.objects.filter(user=self.request.user).order_by("name")

    def perform_create(self, s):
        s.save(user=self.request.user)

class TopicViewSet(viewsets.ModelViewSet):
    serializer_class = TopicSerializer

    def get_queryset(self):
        qs = Topic.objects.filter(course__user=self.request.user).order_by("-id")
        p = self.request.query_params
        if p.get("status"):
            qs = qs.filter(status=p["status"])
        if p.get("course", "").isdigit():
            qs = qs.filter(course_id=p["course"])
        return qs

@api_view(["GET"])
def stats(request):
    return Response(Course.objects.filter(user=request.user)
        .annotate(done=Sum("topics__done_hours", default=0), target=Sum("topics__target_hours", default=0))
        .values("id", "name", "done", "target").order_by("name"))
