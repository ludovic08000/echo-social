#[test]
fn native_serialized_store_round_trip() {
    use crate::native_api::{
        bundle_create, message_decrypt, message_encrypt, session_establish, store_create,
    };

    let alice = store_create(1001).expect("alice store");
    let bob = store_create(2001).expect("bob store");
    let (bob, bob_bundle) = bundle_create(&bob, 1, 11, 12, 13).expect("bob bundle");
    let alice = session_establish(&alice, "alice", 1, "bob", 1, &bob_bundle)
        .expect("alice session");

    let (alice, message_type, ciphertext) =
        message_encrypt(&alice, "alice", 1, "bob", 1, b"android vers ios")
            .expect("encrypt");
    let (bob, plaintext) =
        message_decrypt(&bob, "bob", 1, "alice", 1, message_type, &ciphertext)
            .expect("decrypt");
    assert_eq!(plaintext, b"android vers ios");

    // A second message proves that both serialized ratchets survive restore.
    let (_bob, reply_type, reply_ciphertext) =
        message_encrypt(&bob, "bob", 1, "alice", 1, b"ios vers android")
            .expect("reply encrypt");
    let (_alice, reply_plaintext) = message_decrypt(
        &alice,
        "alice",
        1,
        "bob",
        1,
        reply_type,
        &reply_ciphertext,
    )
    .expect("reply decrypt");
    assert_eq!(reply_plaintext, b"ios vers android");
}

#[test]
fn adversarial_ciphertext_integrity_and_replay() {
    use crate::native_api::{bundle_create, message_decrypt, message_encrypt, session_establish, store_create};
    let alice = store_create(1001).unwrap();
    let bob = store_create(2001).unwrap();
    let (bob, bundle) = bundle_create(&bob, 1, 11, 12, 13).unwrap();
    let alice = session_establish(&alice, "alice", 1, "bob", 1, &bundle).unwrap();
    let (_, kind, ciphertext) = message_encrypt(&alice, "alice", 1, "bob", 1, b"synthetic integrity test").unwrap();
    for length in 0..ciphertext.len() {
        assert!(message_decrypt(&bob, "bob", 1, "alice", 1, kind, &ciphertext[..length]).is_err(), "accepted truncated ciphertext at length {length}");
    }
    for index in 0..ciphertext.len() {
        let mut mutated = ciphertext.clone();
        mutated[index] ^= 1;
        // Some serialized metadata may not be authenticated; never accept changed plaintext.
        if let Ok((_, plaintext)) = message_decrypt(&bob, "bob", 1, "alice", 1, kind, &mutated) {
            assert_eq!(plaintext, b"synthetic integrity test", "accepted altered plaintext");
        }
    }
    let (bob, plaintext) = message_decrypt(&bob, "bob", 1, "alice", 1, kind, &ciphertext).unwrap();
    assert_eq!(plaintext, b"synthetic integrity test");
    assert!(message_decrypt(&bob, "bob", 1, "alice", 1, kind, &ciphertext).is_err(), "accepted replay");
}
