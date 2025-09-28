import { TrendingUp, DollarSign, BarChart3 } from "lucide-react";
import { NavLink } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    title: "Yield",
    url: "/",
    icon: TrendingUp,
    description: "Stake rBTC and earn rewards"
  },
  {
    title: "Lending",
    url: "/lending", 
    icon: DollarSign,
    description: "Borrow against your collateral"
  }
];

export function AppSidebar() {
  return (
    <Sidebar className="border-r border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <SidebarContent className="gap-6 pt-6">
        <div className="px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <BarChart3 className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-semibold gradient-text">rBTC DeFi</h2>
              <p className="text-xs text-muted-foreground">Rootstock Protocol</p>
            </div>
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Platform
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="h-auto p-3">
                    <NavLink 
                      to={item.url} 
                      end
                      className={({ isActive }) => 
                        `flex flex-col items-start gap-1 transition-colors ${
                          isActive 
                            ? "bg-primary/10 text-primary border-r-2 border-primary" 
                            : "hover:bg-muted/50"
                        }`
                      }
                    >
                      <div className="flex items-center gap-3 w-full">
                        <item.icon className="h-4 w-4" />
                        <span className="font-medium">{item.title}</span>
                      </div>
                      <p className="text-xs text-muted-foreground ml-7">
                        {item.description}
                      </p>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}