import assert from 'node:assert/strict'
import { test } from 'node:test'
import { boxOf, isAddress, isDomain, isOpenDomain } from '../../src/shared/address'
import { strengthOf } from '../../src/shared/password'

test('long enough and not one of those that are tried first; no rules about signs', () => {
  for (const p of ['', 'short', 'elevenchars', 'password1234', 'P@ssw0rd1234', 'aaaaaaaaaaaaaa', 'abcdefghijklmnop', '123456789012345', 'qwertyuiop123', 'abcabcabcabcabc', 'x'.repeat(201)]) assert.equal(strengthOf(p).ok, false, p)
  for (const p of ['marble lantern river seven', 'kTz9vQe2mWp4', 'हाथी घोड़ा नदी पत्थर']) assert.equal(strengthOf(p).ok, true, p)
  assert.equal(strengthOf('kavyaexample12', ['kavya@example.org', 'Kavya']).ok, false, 'their own address')
})
test('one mailbox, however it is spelled, only where that is true', () => {
  // three letters: Gmail gives no name under six, so nobody has it
  assert.equal(boxOf(' A.b.C+news@GoogleMail.com '), 'abc@gmail.com')
  assert.equal(boxOf('a.b+c@example.org'), 'a.b+c@example.org')
  assert.ok(isAddress('a.b+c@example.org') && !isAddress('a@b') && !isAddress('a b@example.org') && !isAddress('@example.org'))
  assert.ok(isDomain('@example.org') && !isDomain('example.org') && isOpenDomain('@gmail.com') && !isOpenDomain('@example.org'))
})
