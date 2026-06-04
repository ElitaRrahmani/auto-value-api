import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { scrypt as _scrypt } from 'crypto';
import { promisify } from 'util';
import { AuthService } from './auth.service';
import { UsersService } from './users.service';
import { User } from './user.entity';

const scrypt = promisify(_scrypt);

describe('AuthService', () => {
  let service: AuthService;
  let fakeUsersService: Partial<UsersService>;

  const createHashedPassword = async (password: string) => {
    const salt = 'test_salt';
    const hash = (await scrypt(password, salt, 32)) as Buffer;

    return `${salt}.${hash.toString('hex')}`;
  };

  beforeEach(async () => {
    fakeUsersService = {
      find: jest.fn(),
      create: jest.fn().mockImplementation((email: string, password: string) => {
        return Promise.resolve({
          id: Math.floor(Math.random() * 999999),
          email,
          password,
          } as User);
      }),
    };

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: fakeUsersService,
        },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('can create an instance of auth service', async () => {
    expect(service).toBeDefined();
  });

  it('creates a new user with a salted and hashed password', async () => {
    (fakeUsersService.find as jest.Mock).mockResolvedValue([]);

    const user = await service.signup('test@test.com', 'asdf');

    expect(user.password).not.toEqual('asdf');

    const [salt, hash] = user.password.split('.');

    expect(salt).toBeDefined();
    expect(hash).toBeDefined();
  });

  it('throws an error if user signs up with email that is in use', async () => {
    (fakeUsersService.find as jest.Mock).mockResolvedValue([
      {
        id: 1,
        email: 'asdf@asdf.com',
        password: 'password',
      } as User,
    ]);

    await expect(service.signup('asdf@asdf.com', 'asdf')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws if signin is called with an unused email', async () => {
    (fakeUsersService.find as jest.Mock).mockResolvedValue([]);

    await expect(
      service.signin('asdflkj@asdlfkj.com', 'passdflkj'),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws if an invalid password is provided', async () => {
    const hashedPassword = await createHashedPassword('correctpassword');

    (fakeUsersService.find as jest.Mock).mockResolvedValue([
      {
        id: 1,
        email: 'test@test.com',
        password: hashedPassword,
      } as User,
    ]);

    await expect(
      service.signin('test@test.com', 'wrongpassword'),
    ).rejects.toThrow(BadRequestException);
  });

  it('returns a user if correct password is provided', async () => {
    const hashedPassword = await createHashedPassword('mypassword');

    const mockUser = {
      id: 1,
      email: 'test@test.com',
      password: hashedPassword,
    } as User;

    (fakeUsersService.find as jest.Mock).mockResolvedValue([mockUser]);

    const user = await service.signin('test@test.com', 'mypassword');

    expect(user).toEqual(mockUser);
  });
});