import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Authentication system', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('handles a signup request', async () => {
    const email = `test-${Date.now()}@test.com`;

    const res = await request(app.getHttpServer())
      .post('/auth/signup')
      .send({
        email,
        password: 'asdf',
      })
      .expect(201);

    expect(res.body.id).toBeDefined();
    expect(res.body.email).toEqual(email);
  });

  it('signs up as a new user then gets the currently signed in user', async () => {
    const email = `elita-${Date.now()}@elita.com`;

    const agent = request.agent(app.getHttpServer());

    await agent
      .post('/auth/signup')
      .send({
        email,
        password: 'asdf',
      })
      .expect(201);

    const whoamiResponse = await agent.get('/auth/whoami').expect(200);

    expect(whoamiResponse.body.email).toEqual(email);
  });
});
