"""Authentication contract: callers depend only on AuthenticatedUser and AuthError."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol, runtime_checkable


@dataclass(frozen=True, slots=True)
class AuthenticatedUser:
    """Verified identity extracted from a signed native Lenz Research access token."""

    uid: str
    email: str | None
    email_verified: bool
    auth_time: int
    display_name: str | None = None
    photo_url: str | None = None
    session_id: str | None = None
    system_role: str = "member"


class AuthError(RuntimeError):
    """Auth failure carrying an HTTP status code so routes map it without leaking internals."""

    def __init__(self, message: str, status_code: int = 401) -> None:
        super().__init__(message)
        self.status_code = status_code


@runtime_checkable
class TokenVerifier(Protocol):
    """Verifies a raw bearer access token and returns the authenticated identity."""

    async def verify(self, token: str) -> AuthenticatedUser: ...
