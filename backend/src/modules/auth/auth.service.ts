import { AppError } from "@/shared/errors/app-error.js";
import { comparePassword, hashPassword } from "@/shared/utils/password.js";
import type { AuthTokenPayload, AuthUser } from "@/shared/types/auth.js";
import type { LoginInput, RegisterInput } from "@/modules/auth/auth.schemas.js";
import { AuthRepository } from "@/modules/auth/auth.repository.js";

type TokenSigner = (payload: AuthTokenPayload) => string;

function toAuthUser(user: { id: string; name: string; email: string }): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

export class AuthService {
  constructor(private readonly authRepository = new AuthRepository()) {}

  async register(input: RegisterInput, signToken: TokenSigner) {
    const existingUser = await this.authRepository.findByEmail(input.email);

    if (existingUser) {
      throw new AppError("Ja existe uma conta com esse email.", 409, "EMAIL_IN_USE");
    }

    const passwordHash = await hashPassword(input.password);

    const user = await this.authRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const authUser = toAuthUser(user);

    return {
      user: authUser,
      token: signToken({
        sub: authUser.id,
        email: authUser.email,
        name: authUser.name,
      }),
    };
  }

  async login(input: LoginInput, signToken: TokenSigner) {
    const user = await this.authRepository.findByEmail(input.email);

    if (!user) {
      throw new AppError("Credenciais invalidas.", 401, "INVALID_CREDENTIALS");
    }

    const passwordMatches = await comparePassword(input.password, user.passwordHash);

    if (!passwordMatches) {
      throw new AppError("Credenciais invalidas.", 401, "INVALID_CREDENTIALS");
    }

    const authUser = toAuthUser(user);

    return {
      user: authUser,
      token: signToken({
        sub: authUser.id,
        email: authUser.email,
        name: authUser.name,
      }),
    };
  }

  async me(userId: string) {
    const user = await this.authRepository.findById(userId);

    if (!user) {
      throw new AppError("Usuario nao encontrado.", 404, "USER_NOT_FOUND");
    }

    return toAuthUser(user);
  }
}
