import bcrypt from 'bcryptjs';

/**
 * 生成密码哈希
 * @param password 明文密码
 * @returns 哈希后的密码
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
  return await bcrypt.hash(password, saltRounds);
}

/**
 * 验证密码
 * @param password 明文密码
 * @param hashedPassword 哈希密码
 * @returns 是否匹配
 */
export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword);
}

// 生成默认密码的工具函数
export async function generateDefaultPasswords() {
  const defaultPassword = '123456';
  const hashedPassword = await hashPassword(defaultPassword);
  console.log(`默认密码 "${defaultPassword}" 的哈希值:`);
  console.log(hashedPassword);
  return hashedPassword;
}

// 如果直接运行此文件，生成密码哈希
if (require.main === module) {
  generateDefaultPasswords();
}