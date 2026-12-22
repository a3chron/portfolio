{
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { self, nixpkgs }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { inherit system; };
    in
    {
      devShells.${system}.default = pkgs.mkShell {
        packages = [
          # Package manager, script runner and test runner.
          pkgs.bun
          # Vercel serves Next on Node, so `next` runs on Node here as well.
          pkgs.nodejs_24
          # Formatter and linter. From nix rather than npm: the npm binary
          # doesn't run on NixOS.
          pkgs.biome
        ];
      };
    };
}
