import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('hello', () => {
    it('should return a hello message', () => {
      expect(appController.getHello()).toEqual({
        message:
          'The backend is awake, caffeinated, and mildly suspicious of the frontend ☕',
      });
    });
  });

  describe('discount', () => {
    it('applies a known coupon code to the given price', () => {
      expect(appController.getDiscount('100', 'SAVE10')).toEqual({
        original: 100,
        final: 90,
        code: 'SAVE10',
      });
    });

    it('computes each call from its own price, independent of prior calls', () => {
      expect(appController.getDiscount('100', 'SAVE10')).toEqual({
        original: 100,
        final: 90,
        code: 'SAVE10',
      });
      expect(appController.getDiscount('200', 'SAVE10')).toEqual({
        original: 200,
        final: 180,
        code: 'SAVE10',
      });
    });

    it('rejects an unknown coupon code', () => {
      expect(() => appController.getDiscount('100', 'BOGUS')).toThrow(
        BadRequestException,
      );
    });

    it('rejects a missing price', () => {
      expect(() =>
        appController.getDiscount(undefined as unknown as string, 'SAVE10'),
      ).toThrow(BadRequestException);
    });

    it('rejects a non-numeric price', () => {
      expect(() => appController.getDiscount('abc', 'SAVE10')).toThrow(
        BadRequestException,
      );
    });
  });
});
