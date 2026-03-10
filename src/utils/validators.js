export const isValidEmail = (email) =>
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);

export const isValidPhone = (phone) =>
  /^[6-9][0-9]{9}$/.test(phone);

export const isStrongPassword = (pw) =>
  pw.length >= 6;

export const isValidName = (name) =>
  name.trim().length >= 2;
