import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { Prisma, User } from '@prisma/client';

export type UserWithoutPassword = Omit<User, 'password' | 'refreshToken' | 'resetToken' | 'resetTokenExp'>;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: any): Promise<any> {
    const user = await this.prisma.user.create({
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
        phoneNumber: true,
        dateOfBirth: true,
        gender: true,
        address: true,
        abhaId: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
        phoneNumber: true,
        dateOfBirth: true,
        gender: true,
        address: true,
        abhaId: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return user;
  }

  async findByAbhaId(abhaId: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { abhaId },
    });
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }): Promise<any[]> {
    const { skip, take, where, orderBy } = params;
    return await this.prisma.user.findMany({
      skip,
      take,
      where,
      orderBy,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
        phoneNumber: true,
        dateOfBirth: true,
        gender: true,
        address: true,
        abhaId: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async update(id: string, data: any): Promise<any> {
    const user = await this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
        phoneNumber: true,
        dateOfBirth: true,
        gender: true,
        address: true,
        abhaId: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return user;
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { lastLogin: new Date() },
    });
  }

  async linkAbhaId(userId: string, abhaId: string): Promise<UserWithoutPassword> {
    // Check if ABHA ID is already linked to another user
    const existingUser = await this.prisma.user.findUnique({
      where: { abhaId },
    });

    if (existingUser && existingUser.id !== userId) {
      throw new ConflictException('ABHA ID is already linked to another account');
    }

    return await this.update(userId, { abhaId });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  async count(where?: Prisma.UserWhereInput): Promise<number> {
    return await this.prisma.user.count({ where });
  }
}