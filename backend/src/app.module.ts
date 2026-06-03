import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { ConfigModule } from '@nestjs/config'
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler'
import { APP_GUARD } from '@nestjs/core'
import configuration from './config/configuration'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { ProductsModule } from './products/products.module'
import { BrandsModule } from './brands/brands.module'
import { CategoriesModule } from './categories/categories.module'
import { ArticlesModule } from './articles/articles.module'
import { OrdersModule } from './orders/orders.module'
import { SlidesModule } from './slides/slides.module'
import { UsersModule } from './users/users.module'
import { VehiclesModule } from './vehicles/vehicles.module'
import { QuotesModule } from './quotes/quotes.module'
import { TecdocModule } from './tecdoc/tecdoc.module'
import { StockModule } from './stock/stock.module'
import { SyncModule } from './sync/sync.module'
import { MailModule } from './mail/mail.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    AuthModule,
    ProductsModule,
    BrandsModule,
    CategoriesModule,
    ArticlesModule,
    OrdersModule,
    SlidesModule,
    UsersModule,
    VehiclesModule,
    QuotesModule,
    TecdocModule,
    StockModule,
    SyncModule,
    MailModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
