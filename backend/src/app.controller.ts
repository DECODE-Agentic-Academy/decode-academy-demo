import { Controller, Get, Query } from '@nestjs/common';
import {
  AppService,
  type DiscountResponse,
  type HelloResponse,
} from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // With the global 'api' prefix (see main.ts), this is GET /api/hello.
  @Get('hello')
  getHello(): HelloResponse {
    return this.appService.getHello();
  }

  // GET /api/discount?price=100&code=SAVE10
  @Get('discount')
  getDiscount(
    @Query('price') price: string,
    @Query('code') code: string,
  ): DiscountResponse {
    return this.appService.applyDiscount(price, code);
  }
}
