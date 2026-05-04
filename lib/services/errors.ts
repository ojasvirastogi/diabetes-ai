export class ServiceError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export function notFound(message = "Not found") {
  return new ServiceError(404, message);
}

export function forbidden(message = "Forbidden") {
  return new ServiceError(403, message);
}

export function unauthorized(message = "Unauthorized") {
  return new ServiceError(401, message);
}

export function badRequest(message = "Bad request") {
  return new ServiceError(400, message);
}
