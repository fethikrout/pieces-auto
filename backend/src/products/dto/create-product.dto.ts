import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, Min } from 'class-validator'
import { Type } from 'class-transformer'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class CreateProductDto {
  @ApiProperty() @IsString() name: string
  @ApiProperty() @IsString() slug: string

  @ApiPropertyOptional() @IsOptional() @IsString() refOem?: string
  @ApiPropertyOptional() @IsOptional() @IsString() refInternal?: string
  @ApiPropertyOptional() @IsOptional() @IsString() brandId?: string
  @ApiPropertyOptional() @IsOptional() @IsString() categoryId?: string

  @ApiProperty() @Type(() => Number) @IsNumber() priceHt: number
  @ApiProperty() @Type(() => Number) @IsNumber() priceTtc: number
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() priceProHt?: number

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) stockQty?: number
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string
  @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) images?: string[]
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isFeatured?: boolean
}
