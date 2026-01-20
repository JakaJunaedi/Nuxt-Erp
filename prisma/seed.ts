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