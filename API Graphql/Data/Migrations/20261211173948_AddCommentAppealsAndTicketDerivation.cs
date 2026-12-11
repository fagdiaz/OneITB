using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCommentAppealsAndTicketDerivation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "Status",
                schema: "dbo",
                table: "SupportTickets",
                type: "varchar(18)",
                unicode: false,
                maxLength: 18,
                nullable: false,
                defaultValue: "Pending",
                oldClrType: typeof(string),
                oldType: "varchar(8)",
                oldUnicode: false,
                oldMaxLength: 8,
                oldDefaultValue: "Pending");

            migrationBuilder.AddColumn<Guid>(
                name: "AssignedProfessorId",
                schema: "dbo",
                table: "SupportTickets",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DerivationNote",
                schema: "dbo",
                table: "SupportTickets",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "AppealCount",
                schema: "dbo",
                table: "Comments",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "AppealReason",
                schema: "dbo",
                table: "Comments",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AppealStatus",
                schema: "dbo",
                table: "Comments",
                type: "varchar(12)",
                unicode: false,
                maxLength: 12,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "CanAuthorEdit",
                schema: "dbo",
                table: "Comments",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "ModeratorAppealMessage",
                schema: "dbo",
                table: "Comments",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_SupportTickets_AssignedProfessorId_CreatedAt",
                schema: "dbo",
                table: "SupportTickets",
                columns: new[] { "AssignedProfessorId", "CreatedAt" });

            migrationBuilder.AddForeignKey(
                name: "FK_SupportTickets_Users_AssignedProfessorId",
                schema: "dbo",
                table: "SupportTickets",
                column: "AssignedProfessorId",
                principalSchema: "dbo",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("UPDATE [dbo].[SupportTickets] SET [Status] = 'Pending' WHERE [Status] = 'DerivedToProfessor';");

            migrationBuilder.DropForeignKey(
                name: "FK_SupportTickets_Users_AssignedProfessorId",
                schema: "dbo",
                table: "SupportTickets");

            migrationBuilder.DropIndex(
                name: "IX_SupportTickets_AssignedProfessorId_CreatedAt",
                schema: "dbo",
                table: "SupportTickets");

            migrationBuilder.DropColumn(
                name: "AssignedProfessorId",
                schema: "dbo",
                table: "SupportTickets");

            migrationBuilder.DropColumn(
                name: "DerivationNote",
                schema: "dbo",
                table: "SupportTickets");

            migrationBuilder.DropColumn(
                name: "AppealCount",
                schema: "dbo",
                table: "Comments");

            migrationBuilder.DropColumn(
                name: "AppealReason",
                schema: "dbo",
                table: "Comments");

            migrationBuilder.DropColumn(
                name: "AppealStatus",
                schema: "dbo",
                table: "Comments");

            migrationBuilder.DropColumn(
                name: "CanAuthorEdit",
                schema: "dbo",
                table: "Comments");

            migrationBuilder.DropColumn(
                name: "ModeratorAppealMessage",
                schema: "dbo",
                table: "Comments");

            migrationBuilder.AlterColumn<string>(
                name: "Status",
                schema: "dbo",
                table: "SupportTickets",
                type: "varchar(8)",
                unicode: false,
                maxLength: 8,
                nullable: false,
                defaultValue: "Pending",
                oldClrType: typeof(string),
                oldType: "varchar(18)",
                oldUnicode: false,
                oldMaxLength: 18,
                oldDefaultValue: "Pending");
        }
    }
}
