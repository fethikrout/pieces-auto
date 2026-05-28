import { IsOptional, IsString, IsInt, Min, IsBoolean } from 'class-validator'
import { Type, Transform } from 'class-transformer'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class SearchProductDto {
  @ApiPropertyOptional() @IsOptional() @IsString() q?: string
  @ApiPropertyOptional() @IsOptional() @IsString() categoryId?: string
  @ApiPropertyOptional() @IsOptional() @IsString() brandId?: string
  @ApiPropertyOptional() @IsOptional() @IsString() refOem?: string

  @ApiPropertyOptional() @IsOptional() @IsString() make?: string
  @ApiPropertyOptional() @IsOptional() @IsString() model?: string
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() year?: number

  @ApiPropertyOptional() @IsOptional() @Transform(({ value }) => value === 'true') @IsBoolean() isActive?: boolean
  @ApiPropertyOptional() @IsOptional() @Transform(({ value }) => value === 'true') @IsBoolean() isFeatured?: boolean

  @ApiPropertyOptional({ default: 1 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1
  @ApiPropertyOptional({ default: 20 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) limit?: number = 20
}
