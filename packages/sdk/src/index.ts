import {
    isConnected,
    requestAccess,
    getAddress,
    signTransaction,
} from "@stellar/freighter-api";
import {
    Contract,
    TransactionBuilder,
    SorobanRpc,
    Networks,
    TimeoutInfinite,
    nativeToScVal,
    xdr,
    scValToNative,
    Account,
} from "@stellar/stellar-sdk";

export class PetProtocolSDK {
    public network: string;
    public rpcUrl: string;
    public contractId: string;
    public server: SorobanRpc.Server;

    constructor(
        contractId: string,
        rpcUrl: string = "https://soroban-testnet.stellar.org",
        network: string = "TESTNET"
    ) {
        this.network = network;
        this.contractId = contractId;
        this.rpcUrl = rpcUrl;
        this.server = new SorobanRpc.Server(rpcUrl);
        console.log(`Pet Protocol SDK Initialized on ${network} with Contract ${contractId}`);
    }

    async checkConnection(): Promise<boolean> {
        try {
            const res = await isConnected();
            if (res.error) return false;
            return res.isConnected;
        } catch (e) {
            console.warn(e);
            return false;
        }
    }

    async connectWallet(): Promise<string> {
        const connected = await this.checkConnection();
        if (!connected) throw new Error("Freighter not detected");

        try {
            const accessObj = await requestAccess();
            if (accessObj.error) throw new Error(accessObj.error);
            return accessObj.address;
        } catch (error: any) {
            console.error("Wallet connection failed", error);
            throw error;
        }
    }

    async getAddress(): Promise<string> {
        const res = await getAddress();
        if (res.error) throw new Error(res.error);
        return res.address;
    }

    async mintPet(name: string): Promise<string> {
        const userAddress = await this.getAddress();
        const account = await this.server.getAccount(userAddress);

        const contract = new Contract(this.contractId);

        // contract.call("mint", userAddress, name)
        let tx = new TransactionBuilder(account, {
            fee: "100",
            networkPassphrase: Networks.TESTNET,
        })
            .addOperation(
                contract.call(
                    "mint",
                    nativeToScVal(userAddress, { type: "address" }),
                    nativeToScVal(name, { type: "string" })
                )
            )
            .setTimeout(TimeoutInfinite)
            .build();

        // Prepare (Simulate) to calculate resources
        // @ts-ignore
        tx = await this.server.prepareTransaction(tx);

        // Sign with Freighter
        const signedTx = await signTransaction(tx.toXDR(), { networkPassphrase: Networks.TESTNET });
        if (signedTx.error) throw new Error(signedTx.error);

        // Send
        const signedTransaction = TransactionBuilder.fromXDR(signedTx.signedTxXdr, Networks.TESTNET);
        // @ts-ignore
        const sendRes = await this.server.sendTransaction(signedTransaction);

        if (sendRes.status !== "PENDING") {
            console.error("SendTransaction Error Response:", sendRes);
            // @ts-ignore
            const errDetail = sendRes.errorResultXdr || JSON.stringify(sendRes);
            throw new Error(`Transaction failed with status: ${sendRes.status}. Details: ${errDetail}`);
        }

        // Poll for status (simplified)
        return sendRes.hash;
    }

    async getPet(owner: string): Promise<any> {
        const contract = new Contract(this.contractId);
        const op = contract.call("get_pet", nativeToScVal(owner, { type: "address" }));

        // Simulate
        // We need a dummy account or just use simulateTransaction (it doesn't strictly need a valid sequence for simulation usually, but cleaner with builder)
        // Actually we can use server.simulateTransaction with just the transaction XDR.
        // We can build a tx with a dummy source for simulation or the user's source.

        // Easier way:
        const account = await this.server.getAccount(owner).catch(() => null);
        // If account doesn't exist on chain, simulation might fail depending on validation.
        // Let's assume user interacts only if funded.

        // Minimal tx for simulation
        const tx = new TransactionBuilder(
            new Account(owner, "0"), // Use Account from stellar-sdk
            { fee: "100", networkPassphrase: Networks.TESTNET }
        ).addOperation(op).build();

        const sim = await this.server.simulateTransaction(tx);

        // @ts-ignore
        if (SorobanRpc.Api.isSimulationSuccess(sim) && sim.result) {
            // Parse result
            // @ts-ignore
            return scValToNative(sim.result.retval);
        }
        return null;
    }
}
