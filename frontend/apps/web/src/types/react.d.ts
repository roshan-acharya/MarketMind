import "react";

declare module "react" {
  function createElement<P>(
    type: ForwardRefExoticComponent<P>,
    props?: Attributes & P | null,
    ...children: ReactNode[]
  ): ReactElement<P>;
}
