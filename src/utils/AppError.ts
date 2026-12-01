class AppError extends Error {
  statusCode: number;
  errors?: { field: string; message: string }[] | undefined;

  constructor(
    message: string,
    statuscode: number,
    errors?: { field: string; message: string }[] | undefined
  ) {
    super(message);
    this.statusCode = statuscode;
    this.errors = errors;
  }
}

export default AppError;