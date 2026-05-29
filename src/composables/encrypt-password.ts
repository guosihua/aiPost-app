import JSEncrypt from 'encryptlong'

export function useEncryptPassword(pubKey: string, str: string) {
  const encrypt = new JSEncrypt()
  encrypt.setPublicKey(pubKey)
  return encrypt.encryptLong(str)
}
