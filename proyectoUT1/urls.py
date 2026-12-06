from django.contrib import admin
from django.urls import include, path
from .views import saludo_dam

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', saludo_dam),
    path('productos/', include('productos.urls')),
]
