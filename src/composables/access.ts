import { toArray } from '@v-c/utils'
import type { UserTypeEnum } from '~@/api/common/user'
import type { AccessEnum } from '~@/utils/constant'

export function useAccess() {
  const userStore = useUserStore()
  const roles = computed(() => userStore.roles)
  const hasAccess = (roles: (string | number)[] | string | number | AccessEnum) => {
    const accessRoles = userStore.roles
    const roleArr = toArray(roles).flat(1)
    return roleArr.some(role => accessRoles?.includes(role))
  }
  return {
    hasAccess,
    roles,
  }
}

export function useUseType() {
  const userStore = useUserStore()
  const userType = computed(() => userStore.userInfo?.userType)
  const hasUserType = (userType: UserTypeEnum) => {
    const accessUserType = userStore.userInfo?.userType
    return accessUserType === userType
  }
  const hasAnyUserType = (userTypes: UserTypeEnum[]) => {
    const accessUserType = userStore.userInfo?.userType
    return userTypes?.length > 0 ? userTypes.includes(accessUserType) : false
  }
  return {
    hasUserType,
    hasAnyUserType,
    userType,
  }
}
