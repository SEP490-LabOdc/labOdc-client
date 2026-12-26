import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { apiResponse, fakeBankList, fakeUser, fakeWallet } from './fixtures'

export const API = 'http://api.labodc.test'

// Mocked responses carry what the screen reads. They do not prove the backend.
export const server = setupServer(
    http.get('https://api.vietqr.io/v2/banks', () => HttpResponse.json(fakeBankList)),
    http.get(`${API}/api/v1/users/${fakeUser.id}`, () => HttpResponse.json(apiResponse(fakeUser))),
    http.get(`${API}/api/v1/wallets/me`, () => HttpResponse.json(apiResponse(fakeWallet()))),
    http.get(`${API}/api/v1/transactions/my-transactions`, () =>
        HttpResponse.json(apiResponse({ data: [] })),
    ),
)

export const unhandledRequests: string[] = []
server.events.on('request:unhandled', ({ request }) => {
    unhandledRequests.push(`${request.method} ${request.url}`)
})
