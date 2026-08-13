import { NavLink } from "react-router-dom";

import {
  FaBook,
  FaUsers,
  FaExchangeAlt,
  FaClipboardList,
  FaMoneyBillWave,
  FaChartBar,
  FaRobot,
  FaCog,
  FaSignOutAlt,
  FaHome,
  FaBookOpen,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";


import "./Sidebar.css";

import useAuth from "../hooks/useAuth";


const menuItems = [

{
name:"Dashboard",
path:"/dashboard",
icon:<FaHome/>
},

{
name:"Books",
path:"/books",
icon:<FaBook/>
},

{
name:"Members",
path:"/members",
icon:<FaUsers/>
},

{
name:"Transactions",
path:"/transactions",
icon:<FaExchangeAlt/>
},

{
name:"Reservations",
path:"/reservations",
icon:<FaClipboardList/>
},

{
name:"Fines",
path:"/fines",
icon:<FaMoneyBillWave/>
},

{
name:"Reports",
path:"/reports",
icon:<FaChartBar/>
},

{
name:"Intelligence Centre",
path:"/intelligence",
icon:<FaRobot/>
},

];



function Sidebar({collapsed,setCollapsed}) {


const {logout}=useAuth();


return (

<aside className={`sidebar ${collapsed ? "sidebar-collapsed":""}`}>


<button
className="sidebar-toggle"
onClick={()=>setCollapsed(!collapsed)}
>

{
collapsed
?
<FaChevronRight/>
:
<FaChevronLeft/>
}

</button>



<div>


<div className="sidebar-logo">

<FaBookOpen className="logo-icon"/>


<div className="logo-text">

<h2>Library LMS</h2>

<p>
Management System
</p>

</div>


</div>



<nav className="sidebar-menu">


{
menuItems.map(item=>(


<NavLink

key={item.path}

to={item.path}

title={collapsed ? item.name : ""}

className={({isActive})=>
isActive
?
"menu-item active"
:
"menu-item"
}

>


<span className="menu-icon">
{item.icon}
</span>


<span className="menu-text">
{item.name}
</span>


</NavLink>


))

}


</nav>


</div>





<div className="sidebar-footer">


<NavLink
to="/settings"
className="menu-item"
title={collapsed ? "Settings":""}
>

<FaCog className="menu-icon"/>

<span className="menu-text">
Settings
</span>


</NavLink>



<button
className="logout-btn"
onClick={logout}
title={collapsed ? "Logout":""}
>


<FaSignOutAlt className="menu-icon"/>


<span className="menu-text">
Logout
</span>


</button>



</div>


</aside>

);


}


export default Sidebar;