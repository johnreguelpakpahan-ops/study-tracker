from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView
from tracker import views

router = DefaultRouter()
router.register("courses", views.CourseViewSet, basename="course")
router.register("topics", views.TopicViewSet, basename="topic")

urlpatterns = [
    path("api/register/", views.register),
    path("api/login/", TokenObtainPairView.as_view()),
    path("api/stats/", views.stats),
    path("api/", include(router.urls)),
]
