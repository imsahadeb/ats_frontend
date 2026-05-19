import React from 'react'
type IconProps = React.HTMLAttributes<SVGElement>
const DashCodeLogo = (props: IconProps) => {
    return (
        <>
            <svg
                {...props}
                width="40" height="40" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Circle on top */}
                <circle cx="34" cy="20" r="7.5" fill="#0F243E" />
                
                {/* Orange path (left loop) */}
                <path d="M 40 28 C 15 35, 10 70, 36 78 C 50 82, 64 74, 69 66" stroke="#ED6A25" strokeWidth="6.5" strokeLinecap="round" fill="none" />
                
                {/* Orange Arrowhead pointing down-left */}
                <path d="M 22 40 L 10 47 L 17 59" stroke="#ED6A25" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                
                {/* Blue path (right loop) */}
                <path d="M 46 28 C 65 30, 80 50, 72 68 C 68 76, 56 80, 48 76" stroke="#5DA7CD" strokeWidth="6.5" strokeLinecap="round" fill="none" />
                
                {/* Blue Arrowhead pointing up-left */}
                <path d="M 42 36 L 41 23 L 53 25" stroke="#5DA7CD" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
        </>
    )
}

export default DashCodeLogo