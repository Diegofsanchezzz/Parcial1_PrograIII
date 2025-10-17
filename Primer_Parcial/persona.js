class Persona {
  constructor(id, nombre, apellido, fechaNacimiento) {
    this.id = Number(id);
    this.nombre = String(nombre);
    this.apellido = String(apellido);
    this.fechaNacimiento = Number(fechaNacimiento);
  }

  toString() {
    return `${this.nombre} ${this.apellido}`;
  }
}

class Ciudadano extends Persona {
  constructor(id, nombre, apellido, fechaNacimiento, dni) {
    super(id, nombre, apellido, fechaNacimiento);
    this.dni = Number(dni);
  }

  toString() {
    return super.toString() + ` - DNI: ${this.dni}`;
  }
}

class Extranjero extends Persona {
  constructor(id, nombre, apellido, fechaNacimiento, paisOrigen) {
    super(id, nombre, apellido, fechaNacimiento);
    this.paisOrigen = String(paisOrigen);
  }

  toString() {
    return super.toString() + ` - País: ${this.paisOrigen}`;
  }
}
