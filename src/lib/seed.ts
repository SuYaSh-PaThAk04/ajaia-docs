import bcrypt from "bcryptjs";
import { SEEDED_USERS } from "@/lib/constants";
import { User } from "@/models/User";

export async function seedUsers() {
  for (const seeded of SEEDED_USERS) {
    const existing = await User.findOne({ email: seeded.email });
    if (existing) continue;

    await User.create({
      name: seeded.name,
      email: seeded.email,
      passwordHash: await bcrypt.hash(seeded.password, 10),
    });
  }
}
