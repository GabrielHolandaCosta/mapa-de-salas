export type AreaAccess = { role: string; accessMangabeiras: boolean; accessGruta: boolean; accessReception12: boolean };

export function canAccessReception(user: AreaAccess): boolean {
  return user.role === 'ADMIN' || (user.accessMangabeiras && user.accessReception12);
}

export function visibleUnits(user: AreaAccess): string[] {
  if (user.role === 'ADMIN') return ['MANGABEIRAS','GRUTA'];
  return [...(user.accessMangabeiras ? ['MANGABEIRAS'] : []), ...(user.accessGruta ? ['GRUTA'] : [])];
}
