import { ethers } from 'ethers';

export interface WalletState {
  address: string | null;
  chainId: number | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  repBalance: string;
  webBalance: string;
  ethBalance: string;
  network: 'testnet' | 'mainnet' | 'unknown';
}

export interface Transaction {
  hash: string;
  type: 'send' | 'receive';
  token: 'REP' | 'WEB' | 'ETH';
  amount: string;
  to: string;
  from: string;
  timestamp: number;
  status: 'pending' | 'confirmed' | 'failed';
}

// 0G Testnet configuration
export const ZEROG_TESTNET = {
  chainId: 16601,
  chainName: '0G Testnet',
  rpcUrl: 'https://evmrpc-testnet.0g.ai',
  blockExplorer: 'https://chainscan-testnet.0g.ai',
  faucetUrl: 'https://faucet.0g.ai',
  nativeCurrency: {
    name: '0G',
    symbol: 'A0GI',
    decimals: 18,
  },
};

// 0G Mainnet configuration
export const ZEROG_MAINNET = {
  chainId: 16600,
  chainName: '0G Mainnet',
  rpcUrl: 'https://evmrpc.0g.ai',
  blockExplorer: 'https://chainscan.0g.ai',
  faucetUrl: null,
  nativeCurrency: {
    name: '0G',
    symbol: 'A0GI',
    decimals: 18,
  },
};

export const NETWORKS = {
  testnet: ZEROG_TESTNET,
  mainnet: ZEROG_MAINNET,
} as const;

export type NetworkKey = keyof typeof NETWORKS;

// Token contract addresses
export const TOKEN_ADDRESSES: Record<NetworkKey, { REP: string; WEB: string }> = {
  testnet: {
    REP: '0x0000000000000000000000000000000000000001',
    WEB: '0x0000000000000000000000000000000000000002',
  },
  mainnet: {
    REP: '0x0000000000000000000000000000000000000001',
    WEB: '0x0000000000000000000000000000000000000002',
  },
};

// ERC-20 ABI
export const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
];

// Soulbound ABI
export const SOULBOUND_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function balanceOf(address) view returns (uint256)',
  'function mint(address to, uint256 amount)',
  'function burn(address from, uint256 amount)',
];

export function detectNetwork(chainId: number | null): NetworkKey | 'unknown' {
  if (chainId === ZEROG_TESTNET.chainId) return 'testnet';
  if (chainId === ZEROG_MAINNET.chainId) return 'mainnet';
  return 'unknown';
}

export async function connectWallet(): Promise<WalletState> {
  if (!window.ethereum) {
    throw new Error('No wallet found. Please install MetaMask.');
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await provider.send('eth_requestAccounts', []);
    
    if (accounts.length === 0) {
      throw new Error('No accounts found.');
    }

    const address = accounts[0];
    const network = await provider.getNetwork();
    const chainId = Number(network.chainId);

    const ethBalance = await provider.getBalance(address);
    const ethFormatted = ethers.formatEther(ethBalance);

    return {
      address,
      chainId,
      isConnected: true,
      isConnecting: false,
      error: null,
      repBalance: '0',
      webBalance: '0',
      ethBalance: ethFormatted,
      network: detectNetwork(chainId),
    };
  } catch (error: any) {
    throw new Error(error.message || 'Failed to connect');
  }
}

export async function switchNetwork(target: NetworkKey): Promise<boolean> {
  if (!window.ethereum) return false;

  const config = NETWORKS[target];
  const chainIdHex = `0x${config.chainId.toString(16)}`;

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: chainIdHex }],
    });
    return true;
  } catch (err: any) {
    if (err.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: chainIdHex,
            chainName: config.chainName,
            nativeCurrency: config.nativeCurrency,
            rpcUrls: [config.rpcUrl],
            blockExplorerUrls: [config.blockExplorer],
          }],
        });
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

export async function signMessage(message: string): Promise<{ signature: string; address: string }> {
  if (!window.ethereum) {
    throw new Error('No wallet found');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  const signature = await signer.signMessage(message);

  return { signature, address };
}

export function verifySignature(message: string, signature: string, expectedAddress: string): boolean {
  try {
    const recoveredAddress = ethers.verifyMessage(message, signature);
    return recoveredAddress.toLowerCase() === expectedAddress.toLowerCase();
  } catch {
    return false;
  }
}

export async function sendToken(
  toAddress: string,
  amount: string,
  tokenType: 'REP' | 'WEB' | 'ETH'
): Promise<string> {
  if (!window.ethereum) {
    throw new Error('No wallet found');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();

  if (tokenType === 'ETH') {
    const tx = await signer.sendTransaction({
      to: toAddress,
      value: ethers.parseEther(amount),
    });
    return tx.hash;
  } else {
    throw new Error('REP is non-transferable. WEB transfers require deployed contract.');
  }
}

export function formatAddress(address: string | null): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function is0GNetwork(chainId: number | null): boolean {
  return chainId === ZEROG_TESTNET.chainId || chainId === ZEROG_MAINNET.chainId;
}

export function getBlockExplorer(chainId: number | null): string {
  if (chainId === ZEROG_MAINNET.chainId) return ZEROG_MAINNET.blockExplorer;
  return ZEROG_TESTNET.blockExplorer;
}

declare global {
  interface Window {
    ethereum?: any;
  }
}
