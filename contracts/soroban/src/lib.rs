#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Pet {
    pub name: String,
    pub level: u32,
    pub owner: Address,
}

#[contract]
pub struct PetRegistry;

#[contractimpl]
impl PetRegistry {
    pub fn mint(env: Env, to: Address, name: String) {
        to.require_auth();

        // Storage key: User Address -> Pet
        if env.storage().persistent().has(&to) {
            panic!("You already have a pet!");
        }

        let pet = Pet {
            name,
            level: 1,
            owner: to.clone(),
        };

        env.storage().persistent().set(&to, &pet);
    }

    pub fn get_pet(env: Env, owner: Address) -> Option<Pet> {
        env.storage().persistent().get(&owner)
    }
}

mod test;
