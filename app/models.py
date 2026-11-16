from datetime import datetime, timezone
from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional

# --- Importaciones de SQLAlchemy ---
from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

# ==========================================
# MODELOS ORM DE SQLALCHEMY (Capa de Persistencia)
# ==========================================

class Usuario(Base):
    __tablename__ = "usuarios"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False, index=True)
    
    pedidos = relationship("Pedido", back_populates="cliente")

class Administrador(Base):
    __tablename__ = "administradores"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)

class Producto(Base):
    __tablename__ = "productos"

    id = Column(Integer, primary_key=True, index=True)
    categoria = Column(String(50), nullable=False, index=True)  
    nombre = Column(String(100), unique=True, nullable=False)
    descripcion = Column(Text, nullable=False)
    precio = Column(Float, nullable=False)

class Pedido(Base):
    __tablename__ = "pedidos"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    
    metodo_pago = Column(String(20), nullable=False)  
    estado = Column(String(20), nullable=False, default="pendiente") 
    direccion_texto = Column(Text, nullable=False) 
    latitud = Column(Float, nullable=True)           
    longitud = Column(Float, nullable=True)         
    
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    cliente = relationship("Usuario", back_populates="pedidos")
    detalles = relationship("DetallePedido", back_populates="pedido", cascade="all, delete-orphan")

    @property
    def cliente_nombre(self) -> str:
        return self.cliente.nombre if self.cliente else "Desconocido"

class DetallePedido(Base):
    __tablename__ = "detalles_pedido"

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id"), nullable=False)
    
    tipo_producto = Column(String(50), nullable=False)  
    nombre_producto = Column(String(100), nullable=False) 
    precio_unitario = Column(Float, nullable=False)  # Registro histórico del precio
    cantidad = Column(Integer, nullable=False, default=1) 

    pedido = relationship("Pedido", back_populates="detalles")


# ==========================================
# ESQUEMAS PYDANTIC (Capa de Transferencia/DTOs)
# ==========================================

class ProductoResponseSchema(BaseModel):
    id: int
    categoria: str
    nombre: str
    descripcion: str
    precio: float

    model_config = ConfigDict(from_attributes=True)

class ItemPedidoSchema(BaseModel):
    tipo_producto: str = Field(..., description="Categoría del producto")
    nombre_producto: str = Field(..., description="Nombre específico del producto")
    precio_unitario: float = Field(..., ge=0, description="Precio unitario al momento de la compra")
    cantidad: int = Field(..., gt=0)

    model_config = ConfigDict(from_attributes=True)

class PedidoCreateSchema(BaseModel):
    nombre_cliente: str = Field(..., min_length=2, max_length=100)
    metodo_pago: str = Field(..., pattern="^(efectivo|transferencia)$")
    direccion_texto: str = Field(..., min_length=5)
    latitud: Optional[float] = None
    longitud: Optional[float] = None
    items: List[ItemPedidoSchema] = Field(..., min_items=1)

    model_config = ConfigDict(from_attributes=True)

class ItemPedidoResponseSchema(ItemPedidoSchema):
    id: int

class PedidoResponseSchema(BaseModel):
    id: int
    cliente: str = Field(validation_alias="cliente_nombre")
    metodo_pago: str
    estado: str
    direccion_texto: str
    latitud: Optional[float] = None
    longitud: Optional[float] = None
    fecha_creacion: datetime
    items: List[ItemPedidoResponseSchema] = Field(validation_alias="detalles")

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

class PedidoPublicStatusSchema(BaseModel):
    id: int
    estado: str
    metodo_pago: str
    fecha_creacion: datetime
    items: List[ItemPedidoResponseSchema] = Field(validation_alias="detalles")

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

class PedidoUpdateEstadoSchema(BaseModel):
    estado: str = Field(..., pattern="^(pendiente|aceptado|en_camino|entregado|cancelado)$")

    model_config = ConfigDict(from_attributes=True)