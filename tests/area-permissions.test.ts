import { describe, expect, it } from 'vitest';
import { canAccessReception, visibleUnits } from '../src/area-permissions.js';

describe('acesso por unidade e área',()=>{
  it('permite a recepção apenas quando a unidade e a área estão liberadas',()=>{
    const base={role:'EDITOR',accessMangabeiras:true,accessGruta:false,accessReception12:true};
    expect(canAccessReception(base)).toBe(true);
    expect(canAccessReception({...base,accessReception12:false})).toBe(false);
    expect(canAccessReception({...base,accessMangabeiras:false})).toBe(false);
  });
  it('permite aos administradores todas as unidades e a recepção',()=>{
    const admin={role:'ADMIN',accessMangabeiras:false,accessGruta:false,accessReception12:false};
    expect(visibleUnits(admin)).toEqual(['MANGABEIRAS','GRUTA']);
    expect(canAccessReception(admin)).toBe(true);
  });
  it('preserva a escolha individual das unidades',()=>{
    expect(visibleUnits({role:'VIEWER',accessMangabeiras:true,accessGruta:false,accessReception12:true})).toEqual(['MANGABEIRAS']);
    expect(visibleUnits({role:'EDITOR',accessMangabeiras:true,accessGruta:true,accessReception12:true})).toEqual(['MANGABEIRAS','GRUTA']);
  });
});
