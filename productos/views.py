from decimal import Decimal, InvalidOperation
import json
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from .models import Producto


def _parsear_json(request):
    try:
        if not request.body:
            return None, "El cuerpo de la petición no puede estar vacío."
        return json.loads(request.body.decode("utf-8")), None
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None, "El cuerpo de la petición debe ser JSON válido."


def _validar_y_limpiar_datos(data, parcial=False):
    if not isinstance(data, dict):
        return {}, {"general": "El JSON debe ser un objeto."}

    valores = {}
    errores = {}

    if "nombre" in data or not parcial:
        nombre = data.get("nombre")
        if not isinstance(nombre, str) or not nombre.strip():
            errores["nombre"] = "El nombre es obligatorio y debe ser texto."
        elif len(nombre.strip()) > 120:
            errores["nombre"] = "El nombre no puede superar los 120 caracteres."
        else:
            valores["nombre"] = nombre.strip()

    if "descripcion" in data:
        desc = data.get("descripcion")
        if desc is None:
            valores["descripcion"] = ""
        elif not isinstance(desc, str):
            errores["descripcion"] = "La descripción debe ser texto."
        else:
            valores["descripcion"] = desc

    if "precio" in data or not parcial:
        precio_raw = data.get("precio")
        try:
            precio = Decimal(str(precio_raw))
            if precio <= 0:
                errores["precio"] = "El precio debe ser mayor que 0."
            else:
                valores["precio"] = precio
        except (InvalidOperation, TypeError, ValueError):
            errores["precio"] = "El precio debe ser un número decimal válido."

    if "stock" in data or not parcial:
        stock_raw = data.get("stock")
        if isinstance(stock_raw, bool) or not isinstance(stock_raw, int):
            errores["stock"] = "El stock debe ser un número entero."
        elif stock_raw < 0:
            errores["stock"] = "El stock no puede ser negativo."
        else:
            valores["stock"] = stock_raw

    if "disponible" in data or not parcial:
        disp = data.get("disponible")
        if not isinstance(disp, bool):
            errores["disponible"] = "Disponible debe ser true o false."
        else:
            valores["disponible"] = disp

    return valores, errores


def _serializar_producto(producto):
    return {
        "id": producto.id,
        "nombre": producto.nombre,
        "descripcion": producto.descripcion,
        "precio": str(producto.precio),
        "stock": producto.stock,
        "disponible": producto.disponible,
    }


@csrf_exempt
def productos_coleccion(request):
    if request.method == "GET":
        productos = [_serializar_producto(p) for p in Producto.objects.all().order_by("id")]
        return JsonResponse(productos, safe=False, status=200)

    if request.method == "POST":
        data, err_json = _parsear_json(request)
        if err_json:
            return JsonResponse({"error": err_json}, status=400)

        valores, errores = _validar_y_limpiar_datos(data, parcial=False)
        if errores:
            return JsonResponse({"errores": errores}, status=400)

        producto = Producto.objects.create(**valores)
        return JsonResponse(_serializar_producto(producto), status=201)

    return JsonResponse({"error": "Método no permitido."}, status=405)


@csrf_exempt
def producto_detalle(request, pk):
    producto = get_object_or_404(Producto, pk=pk)

    if request.method == "GET":
        return JsonResponse(_serializar_producto(producto), status=200)

    if request.method in ("PUT", "PATCH"):
        data, err_json = _parsear_json(request)
        if err_json:
            return JsonResponse({"error": err_json}, status=400)

        parcial = request.method == "PATCH"
        valores, errores = _validar_y_limpiar_datos(data, parcial=parcial)
        if errores:
            return JsonResponse({"errores": errores}, status=400)

        for campo, valor in valores.items():
            setattr(producto, campo, valor)
        producto.save()
        return JsonResponse(_serializar_producto(producto), status=200)

    if request.method == "DELETE":
        producto.delete()
        return JsonResponse({"mensaje": f"Producto {pk} eliminado."}, status=200)

    return JsonResponse({"error": "Método no permitido."}, status=405)

    


    /
    def _parsear_json(request):
    """Parsea el cuerpo JSON de la petición. Devuelve (datos, None) o (None, error_msg)."""
    if not request.body:
        return None, "El cuerpo de la petición está vacío."
    try:
        datos = json.loads(request.body.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None, "El cuerpo de la petición no es un JSON válido."
    if not isinstance(datos, dict):
        return None, "El JSON debe ser un objeto clave-valor."
    return datos, None


def _validar_y_limpiar_datos(datos, parcial=False):
    """Valida y limpia los campos de Producto. Devuelve (limpios, errores)."""
    limpios = {}
    errores = {}

    if not parcial or "nombre" in datos:
        nombre = datos.get("nombre")
        if not isinstance(nombre, str) or not nombre.strip():
            errores["nombre"] = "El nombre es obligatorio y debe ser texto no vacío."
        else:
            limpios["nombre"] = nombre.strip()

    if not parcial or "descripcion" in datos:
        descripcion = datos.get("descripcion", "")
        if descripcion is None:
            limpios["descripcion"] = ""
        elif not isinstance(descripcion, str):
            errores["descripcion"] = "La descripción debe ser una cadena de texto."
        else:
            limpios["descripcion"] = descripcion.strip()

    if not parcial or "precio" in datos:
        precio = datos.get("precio")
        try:
            precio_dec = Decimal(str(precio))
            if precio_dec <= 0:
                errores["precio"] = "El precio debe ser mayor que 0."
            else:
                limpios["precio"] = precio_dec
        except (InvalidOperation, TypeError, ValueError):
            errores["precio"] = "El precio debe ser un número válido mayor que 0."

    if not parcial or "stock" in datos:
        stock = datos.get("stock")
        if isinstance(stock, bool) or not isinstance(stock, int) or stock < 0:
            errores["stock"] = "El stock debe ser un número entero mayor o igual a 0."
        else:
            limpios["stock"] = stock

    if not parcial or "disponible" in datos:
        disponible = datos.get("disponible")
        if not isinstance(disponible, bool):
            errores["disponible"] = "El campo disponible debe ser booleano (true/false)."
        else:
            limpios["disponible"] = disponible

    return limpios, errores