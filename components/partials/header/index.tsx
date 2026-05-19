import React from 'react'
import HeaderContent from './header-content'
import HeaderSearch from './header-search'
import ProfileInfo from './profile-info'
import Notifications from './notifications'
import Messages from "./messages"
import { Cart } from './cart'
import ThemeSwitcher from './theme-switcher'
import HorizontalMenu from "./horizontal-menu"
import LocalSwitcher from './locale-switcher'
import HeaderLogo from "./header-logo"


const DashCodeHeader = async () => {
    return (
        <>
            <HeaderContent>
                <div className='flex-none flex gap-3 items-center justify-start'>
                    <HeaderLogo />
                    <HeaderSearch />
                </div>
                <div className='flex-1 flex justify-center'>
                    <HorizontalMenu />
                </div>
                <div className="nav-tools flex-none flex items-center justify-end md:gap-4 gap-3">
                    <LocalSwitcher />
                    <ThemeSwitcher />
                    <Cart />
                    <Messages />
                    <Notifications />
                    <ProfileInfo />
                </div>
            </HeaderContent>
        </>
    )
}

export default DashCodeHeader