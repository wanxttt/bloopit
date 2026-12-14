#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/26951ce3656829c157ddbcb2b07cea61b953125e0f789ec358881c6218325cb2/contract';
import startContract from '../../snapshots/26951ce3656829c157ddbcb2b07cea61b953125e0f789ec358881c6218325cb2/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d747bc8d0ef279bec50d0b6d2fdf21ce7ba7fdbf3b0376fa9a6d1b5ad0507db9/contract';
import endContract from '../../snapshots/d747bc8d0ef279bec50d0b6d2fdf21ce7ba7fdbf3b0376fa9a6d1b5ad0507db9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropDefault({ schema: 'public', table: 'Product', column: 'id' }),
      this.alterColumnType({
        schema: 'public',
        table: 'Product',
        column: 'id',
        type: 'text',
        operationClass: 'widening',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
