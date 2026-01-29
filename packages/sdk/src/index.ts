import {
    isConnected,
    requestAccess,
    getAddress,
} from "@stellar/freighter-api";

export class PetProtocolSDK {
    public network: string;

    constructor(network: string = "TESTNET") {
        this.network = network;
        console.log(`Pet Protocol SDK Initialized on ${network}`);
    }

    /**
     * Checks if Freighter is installed.
     */
    async checkConnection(): Promise<boolean> {
        try {
            const res = await isConnected();
            if (res.error) return false;
            return res.isConnected;
        } catch (e) {
            return false;
        }
    }

    /**
     * Connects to the wallet and returns the address.
     */
    async connectWallet(): Promise<string> {
        const connected = await this.checkConnection();
        if (!connected) {
            throw new Error("Freighter not detected or installed");
        }

        try {
            const accessObj = await requestAccess();
            if (accessObj.error) {
                throw new Error("User denied access or error occurred");
            }
            return accessObj.address;
        } catch (error: any) {
            console.error("Wallet connection failed", error);
            throw error;
        }
    }

    /**
     * Get the connected address (if already connected).
     */
    async getAddress(): Promise<string> {
        const res = await getAddress();
        if (res.error) throw new Error(res.error.toString());
        return res.address;
    }
}
