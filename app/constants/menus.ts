import type { NavMenu, NavMenuItems } from '~/types/nav'

export const navMenu: NavMenu[] = [
  {
    heading: 'Menu',
    items: [
      {
        title: 'Home',
        icon: 'i-lucide-home',
        link: '/',
      },
      {
        title: 'Email',
        icon: 'i-lucide-mail',
        link: '/email',
      },
      {
        title: 'Calendar',
        icon: 'i-lucide-calendar-check-2',
        link: '/calendar',
      },
    ],
  },
  {
    heading: 'Project',
    items: [
      {
        title: 'Kanban Board',
        icon: 'i-lucide-kanban',
        link: '/kanban',
        new: true,
      },
      {
        title: 'Tasks',
        icon: 'i-lucide-list-todo',
        link: '/tasks',
      },
      {
        title: 'Hiring',
        icon: 'i-lucide-scan-face',
        link: '/hiring',
      },
    ],
  },
  {
    heading: 'Menu Navigation',
    items: [
      {
        title: 'Employee Management',
        icon: 'i-lucide-users',
        defaultOpen: true,
        children: [
          {
            title: 'Dashboard Employee',
            icon: 'i-lucide-circle',
            link: '/employee',
          },
          {
            title: 'Onboarding',
            icon: 'i-lucide-circle',
            link: '/onboarding',
          },
          {
            title: 'Attendance',
            icon: 'i-lucide-circle',
            link: '/attendance',
          },
          {
            title: 'Leave',
            icon: 'i-lucide-circle',
            link: '/leave',
          },
          {
            title: 'Organization',
            icon: 'i-lucide-circle',
            link: '/organization',
          },
        ],
      },

      {
        title: 'Compliance and Security',
        icon: 'i-lucide-key-round',
        children: [
          {
            title: 'Bucket Documents',
            icon: 'i-lucide-circle',
            link: '/documents',
          },
          {
            title: 'Users Management',
            icon: 'i-lucide-users',
            link: '/user',
          },
          {
            title: 'Audit Log',
            icon: 'i-lucide-circle',
            link: '/audit',
          },
        ],
      },
      {
        title: 'System Administration',
        icon: 'i-lucide-settings',
        children: [

          {
            title: 'Roles',
            icon: 'i-lucide-shield',
            link: '/roles',
          },
          {
            title: 'Users Access',
            icon: 'i-lucide-users',
            link: '/user',
          },
          {
            title: 'Audit Log',
            icon: 'i-lucide-circle',
            link: '/audit',
          },
        ],
      },
    ],
  },
]

export const navMenuBottom: NavMenuItems = [
  {
    title: 'Help & Support',
    icon: 'i-lucide-circle-help',
    link: 'https://github.com/dianprata/nuxt-shadcn-dashboard',
  }
]
