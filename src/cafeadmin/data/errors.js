// A small, consistent error taxonomy shared by the mock and API repository
// implementations, so pages handle failures the same way in either mode.

export class AppError extends Error {
    constructor(message, { code = "error", meta = null } = {}) {
        super(message);
        this.name = "AppError";
        this.code = code;
        this.meta = meta;
    }
}

/** Field-level validation failure. `fields` is { fieldName: message }. */
export class ValidationError extends AppError {
    constructor(fields, message = "Please fix the highlighted fields.") {
        super(message, { code: "validation" });
        this.name = "ValidationError";
        this.fields = fields || {};
    }
}

/** A write was blocked because of a related record (e.g. delete with children). */
export class ConflictError extends AppError {
    constructor(message, meta = null) {
        super(message, { code: "conflict", meta });
        this.name = "ConflictError";
    }
}

export class NotFoundError extends AppError {
    constructor(message = "That record could not be found.") {
        super(message, { code: "not_found" });
        this.name = "NotFoundError";
    }
}

/** Network/transport failure, or API mode with no base URL configured. */
export class NetworkError extends AppError {
    constructor(message) {
        super(message, { code: "network" });
        this.name = "NetworkError";
    }
}

/** Non-2xx response from the backend. */
export class ApiError extends AppError {
    constructor(status, data, message) {
        super(message || `Request failed with status ${status}`, {
            code: "api",
            meta: { status, data },
        });
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

/** A single human-readable message for any thrown value. */
export function errorMessage(error) {
    if (!error) return "Something went wrong. Please try again.";
    if (error instanceof ValidationError) return error.message;
    if (error instanceof AppError) return error.message;
    return error.message || "Something went wrong. Please try again.";
}

/** { field: message } for wiring server/validation errors back into a form. */
export function fieldErrors(error) {
    if (error instanceof ValidationError) return error.fields;
    return {};
}
