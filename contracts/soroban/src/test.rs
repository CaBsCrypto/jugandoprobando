#![cfg(test)]
use super::{Pet, PetRegistry, PetRegistryClient};
use soroban_sdk::{testutils::Address as _, Address, Env, String};

#[test]
fn test_mint_and_get_pet() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_address = env.register(PetRegistry, ());
    let client = PetRegistryClient::new(&env, &contract_address);

    let user = Address::generate(&env);
    let pet_name = String::from_str(&env, "Fluffy");

    // Mint a pet
    client.mint(&user, &pet_name);

    // Verify pet data
    let pet = client.get_pet(&user).expect("Pet not found");
    
    assert_eq!(pet.name, pet_name);
    assert_eq!(pet.level, 1);
    assert_eq!(pet.owner, user);
    
    // Verify duplicate minting fails (optional, good for robustness)
    // In actual unit tests we might expect panic, but basic flow is key here.
}
