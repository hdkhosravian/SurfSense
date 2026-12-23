/** Same rule as `validate_password_strength` in backend/auth/passwords.py, so the form can say it before sending. */
export const PASSWORD_RULE_HINT = "حداقل ۸ کاراکتر، با دست‌کم یک حرف و یک عدد.";

export function passwordProblem(password: string): string | null {
  if (password.length < 8) return "گذرواژه باید حداقل ۸ کاراکتر باشد.";
  if (password.length > 128) return "گذرواژه نباید بیش از ۱۲۸ کاراکتر باشد.";
  if (!/\p{L}/u.test(password) || !/\p{Nd}/u.test(password)) {
    return "گذرواژه باید دست‌کم یک حرف و یک عدد داشته باشد.";
  }
  return null;
}
