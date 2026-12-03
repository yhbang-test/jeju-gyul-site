// 로그인이 필요한 API를 부를 때 쓰는 fetch
// localStorage의 토큰을 Authorization 헤더에 자동으로 붙여줌
export async function authFetch(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token')
  const headers = new Headers(options.headers)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  return fetch(url, { ...options, headers })
}