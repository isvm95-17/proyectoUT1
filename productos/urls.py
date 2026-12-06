from django.urls import path
from . import views

urlpatterns = [
    path('', views.productos_coleccion, name='productos_coleccion'),
    path('<int:pk>/', views.producto_detalle, name='producto_detalle'),
]