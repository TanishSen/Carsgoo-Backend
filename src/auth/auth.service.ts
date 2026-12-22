import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

const PROFILE = {
  id: true,
  email: true,
  role: true,
  firstName: true,
  lastName: true,
  phone: true,
} satisfies Prisma.UserSelect;

type Profile = Prisma.UserGetPayload<{ select: typeof PROFILE }>;

const HASH_ROUNDS = 12;

function omitPassword(user: Profile & { password?: string }): Profile {
  const profile = { ...user };
  delete profile.password;
  return profile;
}

@Injectable()
export class AuthService {
  // Compared against when the email is unknown, so both failures take as long.
  private readonly dummyHash = bcrypt.hash('unknown-account', HASH_ROUNDS);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register({ password, ...details }: RegisterDto) {
    try {
      const user = await this.prisma.user.create({
        data: {
          ...details,
          password: await bcrypt.hash(password, HASH_ROUNDS),
        },
        select: PROFILE,
      });
      return this.session(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'An account with this email already exists',
        );
      }
      throw error;
    }
  }

  async login({ email, password }: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { ...PROFILE, password: true },
    });
    const matches = await bcrypt.compare(
      password,
      user?.password ?? (await this.dummyHash),
    );
    if (!user || !matches) {
      throw new UnauthorizedException('Wrong email or password');
    }
    return this.session(omitPassword(user));
  }

  async profile(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: PROFILE,
    });
    if (!user) throw new UnauthorizedException('This account no longer exists');
    return user;
  }

  private async session(user: Profile) {
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      role: user.role,
    });
    return { accessToken, user };
  }
}
