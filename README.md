![nuxt-shadcn-dashboard-social-card](https://nuxt-shadcn-dashboard.vercel.app/social-card.png)

# Nuxt Shadcn Vue TailwindCSS 4 - Dashboard

[![built with nuxt][nuxt-src]][nuxt-href]

- [Live demo](https://nuxt-shadcn-dashboard.vercel.app)
- [Component Documentation](https://shadcn-vue.com/docs/introduction)

## Quick Start

```bash [Terminal]
npx nuxi@latest init -t github:dianprata/nuxt-shadcn-dashboard my-dashboard-app
cd my-dashboard-app
pnpm i # If you don't have pnpm installed, run: npm install -g pnpm
```

## App Settings
You can change the app settings in `app.config.ts` file.
If you want to change app settings, you have to clear cookie 'app_settings' first.
```
export default defineAppConfig({
  appSettings: {
    sidebar: {
      collapsible: 'offcanvas', // 'offcanvas' | 'icon' | 'none'
      side: 'left', // 'left' | 'right'
      variant: 'inset', // 'sidebar' | 'floating' | 'inset'
    },
    theme: {
      color: 'default', // 'default' | 'blue' | 'green' | 'orange' | 'purple' | 'red' | 'teal' | 'yellow' | 'rose'
      type: 'scaled', // 'default' | 'mono' | 'scaled'
    }
  },
})
```

## Setup Instructions

## 1. Install Dependencies

```bash
npm install @prisma/client bcryptjs jsonwebtoken zod
npm install -D prisma @types/bcryptjs @types/jsonwebtoken
```

## 2. Environment Variables

Create `.env` file:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/db_name"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
NODE_ENV="development"
```

## 3. Prisma Setup

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed database
npx prisma db seed
```

## 4. Create Seed File

Create `prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create Permissions
  const permissions = await Promise.all([
    prisma.permission.create({ data: { name: 'user:view', description: 'View users' } }),
    prisma.permission.create({ data: { name: 'user:create', description: 'Create users' } }),
    prisma.permission.create({ data: { name: 'user:update', description: 'Update users' } }),
    prisma.permission.create({ data: { name: 'user:delete', description: 'Delete users' } }),
    prisma.permission.create({ data: { name: 'role:view', description: 'View roles' } }),
    prisma.permission.create({ data: { name: 'role:create', description: 'Create roles' } }),
    prisma.permission.create({ data: { name: 'role:update', description: 'Update roles' } }),
    prisma.permission.create({ data: { name: 'role:delete', description: 'Delete roles' } }),
    prisma.permission.create({ data: { name: 'employee:view', description: 'View employees' } }),
    prisma.permission.create({ data: { name: 'employee:create', description: 'Create employees' } }),
    prisma.permission.create({ data: { name: 'employee:update', description: 'Update employees' } }),
    prisma.permission.create({ data: { name: 'employee:delete', description: 'Delete employees' } }),
    prisma.permission.create({ data: { name: 'jabatan:view', description: 'View jabatan' } }),
    prisma.permission.create({ data: { name: 'jabatan:create', description: 'Create jabatan' } }),
    prisma.permission.create({ data: { name: 'jabatan:update', description: 'Update jabatan' } }),
    prisma.permission.create({ data: { name: 'jabatan:delete', description: 'Delete jabatan' } }),
    prisma.permission.create({ data: { name: 'audit:view', description: 'View audit logs' } }),
  ])

  // Create Roles
  const superAdminRole = await prisma.role.create({
    data: {
      name: 'SUPER_ADMIN',
      description: 'Full system access',
      permissions: {
        create: permissions.map(p => ({ permissionId: p.id }))
      }
    }
  })

  const hrManagerRole = await prisma.role.create({
    data: {
      name: 'HR_MANAGER',
      description: 'HR management access',
      permissions: {
        create: permissions
          .filter(p => 
            p.name.startsWith('employee:') || 
            p.name.startsWith('jabatan:') || 
            p.name === 'user:view' ||
            p.name === 'audit:view'
          )
          .map(p => ({ permissionId: p.id }))
      }
    }
  })

  const hrStaffRole = await prisma.role.create({
    data: {
      name: 'HR_STAFF',
      description: 'HR staff access',
      permissions: {
        create: permissions
          .filter(p => 
            p.name === 'employee:view' ||
            p.name === 'employee:create' ||
            p.name === 'employee:update' ||
            p.name === 'jabatan:view'
          )
          .map(p => ({ permissionId: p.id }))
      }
    }
  })

  const employeeRole = await prisma.role.create({
    data: {
      name: 'EMPLOYEE',
      description: 'Regular employee access',
      permissions: {
        create: permissions
          .filter(p => p.name === 'employee:view' || p.name === 'jabatan:view')
          .map(p => ({ permissionId: p.id }))
      }
    }
  })

  // Create Jabatan
  const jabatanCEO = await prisma.jabatan.create({
    data: { name: 'CEO', level: 1 }
  })

  const jabatanManager = await prisma.jabatan.create({
    data: { name: 'Manager', level: 2 }
  })

  const jabatanStaff = await prisma.jabatan.create({
    data: { name: 'Staff', level: 3 }
  })

  // Create Super Admin User
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@company.com',
      name: 'Super Admin',
      password: hashedPassword,
      roles: {
        create: [{ roleId: superAdminRole.id }]
      }
    }
  })

  // Create Admin Employee
  await prisma.employee.create({
    data: {
      employeeCode: 'EMP001',
      name: 'Super Admin',
      email: 'admin@company.com',
      phone: '+6281234567890',
      status: 'ACTIVE',
      joinDate: new Date('2024-01-01'),
      jabatanId: jabatanCEO.id,
      userId: adminUser.id
    }
  })

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

Add to `package.json`:

```json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

## 5. Nuxt Configuration

Update `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  
  modules: [],
  
  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
    public: {
      apiBase: '/api'
    }
  },
  
  nitro: {
    experimental: {
      database: true
    }
  }
})
```

## 6. API Endpoints Summary

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - List users (requires: user:view)
- `GET /api/users/:id` - Get user (requires: user:view)
- `PUT /api/users/:id` - Update user (requires: user:update)
- `DELETE /api/users/:id` - Delete user (requires: user:delete)

### Employees
- `GET /api/employees` - List employees (requires: employee:view)
- `POST /api/employees` - Create employee (requires: employee:create)
- `GET /api/employees/:id` - Get employee (requires: employee:view)
- `PUT /api/employees/:id` - Update employee (requires: employee:update)
- `DELETE /api/employees/:id` - Delete employee (requires: employee:delete)

### Jabatan
- `GET /api/jabatan` - List jabatan (requires: jabatan:view)
- `POST /api/jabatan` - Create jabatan (requires: jabatan:create)
- `GET /api/jabatan/:id` - Get jabatan (requires: jabatan:view)
- `PUT /api/jabatan/:id` - Update jabatan (requires: jabatan:update)
- `DELETE /api/jabatan/:id` - Delete jabatan (requires: jabatan:delete)

### Roles & Permissions
- `GET /api/roles` - List roles (requires: role:view)
- `POST /api/roles` - Create role (requires: role:create)
- `GET /api/roles/:id` - Get role (requires: role:view)
- `PUT /api/roles/:id` - Update role (requires: role:update)
- `DELETE /api/roles/:id` - Delete role (requires: role:delete)
- `GET /api/permissions` - List permissions (requires: role:view)

### Audit Logs
- `GET /api/audit` - List audit logs (requires: audit:view)
- `GET /api/audit/:id` - Get audit log (requires: audit:view)
- `GET /api/audit/stats` - Get audit statistics (requires: audit:view)

## 7. Role Permissions Matrix

| Permission | SUPER_ADMIN | HR_MANAGER | HR_STAFF | EMPLOYEE |
|------------|-------------|------------|----------|----------|
| user:view | ✅ | ✅ | ❌ | ❌ |
| user:create | ✅ | ❌ | ❌ | ❌ |
| user:update | ✅ | ❌ | ❌ | ❌ |
| user:delete | ✅ | ❌ | ❌ | ❌ |
| role:* | ✅ | ❌ | ❌ | ❌ |
| employee:view | ✅ | ✅ | ✅ | ✅ |
| employee:create | ✅ | ✅ | ✅ | ❌ |
| employee:update | ✅ | ✅ | ✅ | ❌ |
| employee:delete | ✅ | ✅ | ❌ | ❌ |
| jabatan:view | ✅ | ✅ | ✅ | ✅ |
| jabatan:create | ✅ | ✅ | ❌ | ❌ |
| jabatan:update | ✅ | ✅ | ❌ | ❌ |
| jabatan:delete | ✅ | ❌ | ❌ | ❌ |
| audit:view | ✅ | ✅ | ❌ | ❌ |

## 8. Testing

Login as Super Admin:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@company.com",
    "password": "admin123"
  }'
```

Get current user:
```bash
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 9. Security Notes

⚠️ **IMPORTANT:**
- Change `JWT_SECRET` in production
- Use HTTPS in production
- Enable rate limiting
- Implement password policies
- Add CORS configuration
- Enable helmet for security headers
- Regular security audits

## Contributing

1. Clone this repository.
2. Install dependencies `pnpm install`.
3. Use `pnpm run dev` to start dev server.

## Credits

- [Nuxt.js](https://nuxtjs.org/)
- [Shadcn Vue](https://shadcn-vue.com/)
- [TailwindCSS](https://tailwindcss.com/)

## License

MIT

[nuxt-src]: https://img.shields.io/badge/Built%20With%20Nuxt-18181B?logo=nuxt.js
[nuxt-href]: https://nuxt.com/
