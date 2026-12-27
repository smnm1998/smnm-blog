// "/study"는 "/study"와 "/study/frontend"에서 참, "/study-log"에서 거짓
export function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
