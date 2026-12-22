import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import type { Role } from '@prisma/client';
import type { Request } from 'express';

export interface AuthUser {
  id: string;
  role: Role;
}

export type AuthenticatedRequest = Request & { user: AuthUser };

export const IS_PUBLIC = 'isPublic';
export const ROLES = 'roles';

/** Every route needs a valid token unless it is marked with this. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Limits a route to the given roles. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES, roles);

export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext): AuthUser =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);

export const isStaff = (user: AuthUser) => user.role !== 'CUSTOMER';
