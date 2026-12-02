export const MONAD_TESTNET = {
  chainId: 10143,
  name: 'Monad Testnet',
  currency: 'MON',
  rpcUrl: 'https://testnet-rpc.monad.xyz',
  wsUrl: 'wss://testnet-rpc.monad.xyz',
  explorerUrl: 'https://testnet.monadvision.com',
  faucetUrl: 'https://faucet.monad.xyz',
} as const;

export const MONAD_MAINNET = {
  chainId: 143,
  name: 'Monad',
  currency: 'MON',
  rpcUrl: 'https://rpc.monad.xyz',
  explorerUrl: 'https://monadvision.com',
} as const;
